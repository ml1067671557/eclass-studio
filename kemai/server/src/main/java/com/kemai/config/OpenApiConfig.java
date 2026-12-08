package com.kemai.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI kemaiOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("课脉 KEMAI API")
                .description("学生 / 家长 / 管理员三端接口")
                .version("0.1.0"));
    }
}