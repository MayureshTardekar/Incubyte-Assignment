-- Runs only when the Postgres volume is first created.
-- The API integration tests use a separate database so they can truncate freely.
CREATE DATABASE encore_test;
