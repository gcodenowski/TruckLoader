# Truck Loader Project  

Group 3 - CO7051 Software Studio  

This is a group project for CO7051 aimed at creating a microservice  
web app that's supposed to efficiently manage truck loading in a  
logistical setting using a variant of a job-shop scheduling algorithm.  

Group Members:  

**Adithya Dinesh** - Project Manager/Backend Developer  
**Gilbert Kozanowski** - Backend Developer  
**Smit Aryal** - Frontend Developer  
**Naga Bheemesh Reddy Guda** - Frontend Developer  

---

## Backend

The project is aimed to run as a microservice web app.
Main tools used are TypeScript
Node.js and PostgreSQL.

## Project's Architecture

The project is microservice-based.
There are two main microservices:
**-User Service**  
**-Scheduler Service**  

### User Service

## Frontend

The frontend is an Angular 21.2 standalone application in
the `frontend/` directory (git subtree).
It provides a web UI for logging in, managing trucks, and viewing schedules.
In development it runs on port 4200,
in production it is built and served by the gateway on port 3000.

---

## User Manual

A PDF user manual is available at [`TruckLoaderUserManual.pdf`](./TruckLoaderUserManual.pdf) in the project root.
It covers architecture, quick start (including the recommended `install.sh` option),
full API reference, the scheduling algorithm, database schema, and Docker deployment.
