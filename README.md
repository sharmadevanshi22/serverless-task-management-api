# AWS Serverless Task Management API

A serverless CRUD application built using **Amazon API Gateway, AWS Lambda, Amazon DynamoDB, Python, HTML, CSS and JavaScript**. This project provides a browser-based interface to create, retrieve, update and delete tasks through REST API endpoints.

## Architecture

```text
Browser Frontend (HTML, CSS, JavaScript)
                |
                v
       Amazon API Gateway
          (HTTP API)
                |
                v
          AWS Lambda
            (Python)
                |
                v
       Amazon DynamoDB
         (TasksTable)
```

## Project Overview

This project demonstrates the implementation of a serverless application on AWS, connecting a browser-based frontend to backend API endpoints and a NoSQL database.

### Features

- Create new tasks
- Retrieve all tasks
- Retrieve individual tasks by ID
- Update task details and status
- Delete tasks
- Browser-based frontend
- REST API integration with AWS services

## Technologies Used

| Technology | Purpose |
|---|---|
| Amazon API Gateway | Exposes HTTP API endpoints |
| AWS Lambda | Executes backend logic using Python |
| Amazon DynamoDB | Stores task data |
| AWS IAM | Manages Lambda permissions |
| Amazon CloudWatch | Lambda logs and monitoring |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | API integration and frontend logic |
| Git & GitHub | Version control |

## API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| POST | `/tasks` | Create a new task |
| GET | `/tasks/{id}` | Retrieve a task by ID |
| PUT | `/tasks/{id}` | Update an existing task |
| DELETE | `/tasks/{id}` | Delete a task |

## Task Data Structure

```json
{
  "ItemID": "unique-task-id",
  "title": "Learn AWS Serverless",
  "description": "Build a task management application",
  "status": "pending",
  "createdAt": "2026-11-21T18:47:28.714810+00:00"
}
```

## AWS Configuration

- **Region:** Asia Pacific (Mumbai) – `ap-south-1`
- **API:** Amazon API Gateway HTTP API
- **Compute:** AWS Lambda
- **Database:** Amazon DynamoDB
- **Table:** `TasksTable`
- **Partition Key:** `ItemID` (String)

## Frontend

The frontend is built using HTML, CSS and JavaScript. It communicates with the API Gateway endpoints to perform CRUD operations.

Frontend source code:

[`frontend/index.html`](frontend/index.html)

## How the Application Works

1. The user interacts with the frontend in the browser.
2. JavaScript sends HTTP requests to API Gateway.
3. API Gateway invokes the Lambda function.
4. Lambda processes the request and interacts with DynamoDB.
5. DynamoDB stores, retrieves, updates or deletes task records.
6. Lambda returns the response through API Gateway to the frontend.

## Security & Permissions

AWS IAM permissions were configured for the Lambda execution role to allow the required DynamoDB operations.

The application uses API Gateway, Lambda and DynamoDB integration with IAM-based service permissions.

## Learning Outcomes

- Building serverless applications on AWS
- Configuring API Gateway HTTP API routes
- Developing Lambda functions using Python
- Integrating Lambda with DynamoDB
- Configuring IAM permissions for AWS services
- Handling CRUD operations through HTTP requests
- Connecting a frontend to a serverless backend
- Troubleshooting API and CORS issues

## Future Improvements

- Host the frontend using Amazon S3
- Add authentication and authorization
- Implement task filtering and search
- Improve validation and error handling
- Add automated testing and CI/CD

