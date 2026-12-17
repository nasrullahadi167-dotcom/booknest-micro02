-- Database-per-Service initialization for BookNest Microservices
-- Each microservice owns and connects strictly to its own database.

CREATE DATABASE book_catalog_db;
CREATE DATABASE book_orders_db;
CREATE DATABASE book_payments_db;
