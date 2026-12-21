package com.stockpilot;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stockpilot.entity.User;
import com.stockpilot.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StockPilotIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private PasswordEncoder passwordEncoder;

    @Autowired private UserRepository userRepository;
    @Autowired private StockTransactionRepository stockTransactionRepository;
    @Autowired private StockInwardRepository stockInwardRepository;
    @Autowired private StockOutwardRepository stockOutwardRepository;
    @Autowired private PurchaseOrderRepository purchaseOrderRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private SupplierRepository supplierRepository;
    @Autowired private CategoryRepository categoryRepository;

    private String jwtToken;

    @BeforeEach
    void setUp() throws Exception {
        stockTransactionRepository.deleteAll();
        stockInwardRepository.deleteAll();
        stockOutwardRepository.deleteAll();
        purchaseOrderRepository.deleteAll();
        productRepository.deleteAll();
        supplierRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();

        userRepository.save(new User(
                "StockPilot Admin",
                "admin@gmail.com",
                passwordEncoder.encode("admin123"),
                "ADMIN"
        ));

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "admin@gmail.com", "password": "admin123" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.user.email").value("admin@gmail.com"))
                .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        jwtToken = json.get("token").asText();
    }

    @Test
    void authenticationAndSecurityGuardsWork() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "admin@gmail.com", "password": "wrongpassword" }
                                """))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@gmail.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void endToEndInventoryPurchaseOrderAndReportsWorkflow() throws Exception {
        // 1. Category CRUD + duplicate check
        long categoryId = createAndReturnId("/api/categories", """
                { "name": "Electronics", "description": "Displays and laptops" }
                """);
        mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "name": "electronics", "description": "Duplicate" }
                                """))
                .andExpect(status().isConflict());

        // 2. Supplier CRUD
        long supplierId = createAndReturnId("/api/suppliers", """
                {
                  "name": "Apex Tech Distributors",
                  "contactPerson": "Rajesh Sharma",
                  "phone": "+91 98201 44512",
                  "email": "rajesh@apextech.example.com",
                  "address": "Bengaluru"
                }
                """);

        // 3. Product CRUD + duplicate SKU rejection
        long productId = createAndReturnId("/api/products", """
                {
                  "name": "Dell UltraSharp 27",
                  "sku": "SP-MON-2701",
                  "categoryId": %d,
                  "description": "4K monitor",
                  "quantity": 5,
                  "unitPrice": 485.00,
                  "minStockLevel": 10
                }
                """.formatted(categoryId));

        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Duplicate SKU Monitor",
                                  "sku": "sp-mon-2701",
                                  "categoryId": %d,
                                  "quantity": 3,
                                  "unitPrice": 100.00,
                                  "minStockLevel": 2
                                }
                                """.formatted(categoryId)))
                .andExpect(status().isConflict());

        // Cannot delete category referenced by a product
        mockMvc.perform(delete("/api/categories/" + categoryId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isConflict());

        // Low stock alert includes product (5 <= 10)
        mockMvc.perform(get("/api/stock/low-stock")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].sku").value("SP-MON-2701"))
                .andExpect(jsonPath("$[0].deficit").value(5))
                .andExpect(jsonPath("$[0].severity").value("LOW_STOCK"));

        // 4. Create Purchase Order -> must NOT increase stock
        long poId = createAndReturnId("/api/purchase-orders", """
                {
                  "supplierId": %d,
                  "orderDate": "2026-12-01",
                  "expectedDeliveryDate": "2026-12-10",
                  "items": [
                    { "productId": %d, "quantity": 10, "unitPrice": 470.00 }
                  ]
                }
                """.formatted(supplierId, productId));

        mockMvc.perform(get("/api/products/" + productId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(5));

        // Direct PATCH to RECEIVED is blocked
        mockMvc.perform(patch("/api/purchase-orders/" + poId + "/status")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "RECEIVED" }
                                """))
                .andExpect(status().isBadRequest());

        // Approve PO
        mockMvc.perform(patch("/api/purchase-orders/" + poId + "/status")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "APPROVED" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Receive PO -> increases stock from 5 to 15
        mockMvc.perform(post("/api/purchase-orders/" + poId + "/receive")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RECEIVED"))
                .andExpect(jsonPath("$.receivedAt").isNotEmpty());

        mockMvc.perform(get("/api/products/" + productId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(15));

        // Receiving a second time MUST fail with 409 and NOT change stock
        mockMvc.perform(post("/api/purchase-orders/" + poId + "/receive")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/products/" + productId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(15));

        // 5. Stock Inward (+5 -> 20)
        mockMvc.perform(post("/api/stock-inward")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "productId": %d,
                                  "supplierId": %d,
                                  "quantity": 5,
                                  "date": "2026-12-12",
                                  "referenceNo": "GRN-001"
                                }
                                """.formatted(productId, supplierId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.updatedProductStock").value(20));

        // 6. Stock Outward (-8 -> 12) and prevent negative stock (-50 -> 400)
        mockMvc.perform(post("/api/stock-outward")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "productId": %d,
                                  "quantity": 8,
                                  "reason": "Design Studio Upgrade",
                                  "date": "2026-12-14"
                                }
                                """.formatted(productId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.updatedProductStock").value(12));

        mockMvc.perform(post("/api/stock-outward")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "productId": %d,
                                  "quantity": 50,
                                  "reason": "Excess issue"
                                }
                                """.formatted(productId)))
                .andExpect(status().isBadRequest());

        // Cannot delete referenced supplier or product
        mockMvc.perform(delete("/api/suppliers/" + supplierId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/products/" + productId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isConflict());

        // Stock transaction history should have 3 entries: PO_RECEIVE (+10), INWARD (+5), OUTWARD (-8)
        assertThat(stockTransactionRepository.findByProductIdOrderByCreatedAtDescIdDesc(productId)).hasSize(3);

        // 7. Dashboard endpoints
        mockMvc.perform(get("/api/dashboard/summary")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").value(1))
                .andExpect(jsonPath("$.totalStockQuantity").value(12))
                .andExpect(jsonPath("$.receivedPurchaseOrders").value(1));

        mockMvc.perform(get("/api/dashboard/stock-overview")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockByCategory[0].totalQuantity").value(12));

        mockMvc.perform(get("/api/dashboard/purchase-analytics")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyTrends[0].month").value("2026-12"))
                .andExpect(jsonPath("$.monthlyTrends[0].totalSpend").value(4700.00));

        // 8. Reports & CSV export
        mockMvc.perform(get("/api/reports/purchases")
                        .header("Authorization", "Bearer " + jwtToken)
                        .param("startDate", "2026-12-01")
                        .param("endDate", "2026-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(1))
                .andExpect(jsonPath("$.totalSpend").value(4700.00));

        mockMvc.perform(get("/api/reports/purchases/products")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].totalQuantity").value(10));

        mockMvc.perform(get("/api/reports/purchases/suppliers")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].receivedOrders").value(1));

        mockMvc.perform(get("/api/reports/purchases/export")
                        .header("Authorization", "Bearer " + jwtToken)
                        .param("type", "products"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(content().string(containsString("SP-MON-2701")))
                .andExpect(content().string(containsString("4700.00")));
    }

    private long createAndReturnId(String url, String jsonBody) throws Exception {
        MvcResult result = mockMvc.perform(post(url)
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonBody))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }
}
