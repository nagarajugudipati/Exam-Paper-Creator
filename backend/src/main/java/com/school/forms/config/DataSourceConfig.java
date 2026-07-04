package com.school.forms.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.boot.jdbc.DataSourceBuilder;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DriverManager;

@Configuration
public class DataSourceConfig {

    @Bean
    @Primary
    public DataSource dataSource() {
        String mysqlUrl = "jdbc:mysql://localhost:3306/forms2_db?useSSL=false&serverTimezone=UTC";
        String mysqlUser = "root";
        String mysqlPass = "root";
        String mysqlDriver = "com.mysql.cj.jdbc.Driver";

        System.out.println("[DB Initialization] Testing MySQL connection at: " + mysqlUrl);
        try {
            Class.forName(mysqlDriver);
            // Attempt to connect to check if server is responsive
            Connection conn = DriverManager.getConnection(mysqlUrl, mysqlUser, mysqlPass);
            conn.close();
            System.out.println("[DB Initialization] MySQL connected successfully! Using MySQL database.");
            return DataSourceBuilder.create()
                    .url(mysqlUrl + "&createDatabaseIfNotExist=true&allowPublicKeyRetrieval=true")
                    .username(mysqlUser)
                    .password(mysqlPass)
                    .driverClassName(mysqlDriver)
                    .build();
        } catch (Exception e) {
            System.out.println("[DB Initialization] MySQL connection failed: " + e.getMessage());
            System.out.println("[DB Initialization] ⚠️ Fallback triggered: Using local H2 In-Memory Database.");
            
            return DataSourceBuilder.create()
                    .url("jdbc:h2:mem:forms2_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE")
                    .username("sa")
                    .password("")
                    .driverClassName("org.h2.Driver")
                    .build();
        }
    }
}
