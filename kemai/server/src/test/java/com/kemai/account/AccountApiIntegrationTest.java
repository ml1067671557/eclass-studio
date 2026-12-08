package com.kemai.account;

import cn.hutool.json.JSONArray;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers(disabledWithoutDocker = true)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "app.seed-admin=true",
                "app.seed-demo-data=true",
                "app.seed-demo-content=false"
        })
class AccountApiIntegrationTest {

    @Container
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>(DockerImageName.parse("postgres:16-alpine"))
            .withDatabaseName("kemai")
            .withUsername("kemai")
            .withPassword("kemai_dev");

    @Container
    static final GenericContainer<?> REDIS = new GenericContainer<>(DockerImageName.parse("redis:7.4-alpine"))
            .withExposedPorts(6379);

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
        registry.add("spring.data.redis.host", REDIS::getHost);
        registry.add("spring.data.redis.port", () -> REDIS.getMappedPort(6379));
    }

    @LocalServerPort int port;
    private final HttpClient client = HttpClient.newHttpClient();

    @Test
    void loginCreateBindArchiveAndParentCanStillSeeArchivedChild() throws Exception {
        String admin = login("admin", "Admin@123456");
        assertThat(admin).isNotBlank();

        long classId = firstClassId(admin);
        String suffix = String.valueOf(System.nanoTime());
        long studentId = createUser(admin, "STUDENT", "集成学生" + suffix, "it_student_" + suffix, classId);
        long parentId = createUser(admin, "PARENT", "集成家长" + suffix, "it_parent_" + suffix, null);

        assertThat(post("/api/v1/admin/bindings", Map.of(
                "parentId", parentId, "studentId", studentId, "relation", "MOTHER"), admin).statusCode()).isEqualTo(200);

        String parent = login("it_parent_" + suffix, "Password@123");
        JSONArray before = children(parent);
        assertThat(before.size()).isEqualTo(1);
        assertThat(before.getJSONObject(0).getStr("status")).isEqualTo("ACTIVE");

        assertThat(post("/api/v1/admin/users/" + studentId + "/archive", null, admin).statusCode()).isEqualTo(200);

        JSONArray after = children(parent);
        assertThat(after.size()).isEqualTo(1);
        assertThat(after.getJSONObject(0).getStr("status")).isEqualTo("ARCHIVED");
    }

    private String login(String loginName, String password) throws Exception {
        HttpResponse<String> response = post("/api/v1/auth/login",
                Map.of("loginName", loginName, "password", password), null);
        assertThat(response.statusCode()).isEqualTo(200);
        String cookie = response.headers().firstValue("set-cookie").orElse(null);
        assertThat(cookie).isNotBlank();
        return cookie.split(";", 2)[0];
    }

    private long firstClassId(String cookie) throws Exception {
        JSONObject response = JSONUtil.parseObj(get("/api/v1/admin/classes", cookie).body());
        JSONArray classes = response.getJSONArray("data");
        assertThat(classes.size()).isGreaterThan(0);
        return classes.getJSONObject(0).getLong("id");
    }

    private long createUser(String cookie, String role, String displayName, String loginName, Long classId) throws Exception {
        Map<String, Object> body = classId == null
                ? Map.of("role", role, "displayName", displayName, "loginName", loginName, "password", "Password@123")
                : Map.of("role", role, "displayName", displayName, "loginName", loginName, "password", "Password@123", "classId", classId);
        HttpResponse<String> response = post("/api/v1/admin/users", body, cookie);
        assertThat(response.statusCode()).isEqualTo(200);
        return JSONUtil.parseObj(response.body()).getJSONObject("data").getLong("id");
    }

    private JSONArray children(String cookie) throws Exception {
        HttpResponse<String> response = get("/api/v1/parent/children", cookie);
        assertThat(response.statusCode()).isEqualTo(200);
        return JSONUtil.parseObj(response.body()).getJSONArray("data");
    }

    private HttpResponse<String> get(String path, String cookie) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(base() + path))
                .header("Cookie", cookie)
                .GET();
        return client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> post(String path, Object body, String cookie) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(base() + path))
                .header("Content-Type", "application/json");
        if (cookie != null) builder.header("Cookie", cookie);
        if (body == null) {
            builder.POST(HttpRequest.BodyPublishers.noBody());
        } else {
            builder.POST(HttpRequest.BodyPublishers.ofString(JSONUtil.toJsonStr(body)));
        }
        return client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String base() {
        return "http://127.0.0.1:" + port;
    }
}