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

## Project's Architecture

The project is built following the MVC design pattern.  

The Model: PostgreSQL DB holding data on the trucks, loading times  
and loading bays.  

The Controller: Controller processes the requests using *Johnson's Algorithm*  
or by solving the *Permutation Flow-Shop* problem.

The View: This is handled in the front-end as a *system dashboard* that the  
user can interact with. It allows the user to view **truck, station and  
shcedule** data.
