
import json
import boto3
import uuid
import os
from datetime import datetime, timezone

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ.get("TABLE_NAME", "TaskTable"))


def lambda_handler(event, context):
    method = event.get("requestContext", {}).get("http", {}).get("method")
    path = event.get("rawPath", "")
    path_parameters = event.get("pathParameters") or {}
    item_id = path_parameters.get("id")

    body = event.get("body")
    if body:
        body = json.loads(body)
    else:
        body = {}

    # CREATE TASK
    if method == "POST" and path.endswith("/tasks"):
        item_id = str(uuid.uuid4())

        task = {
            "ItemID": item_id,
            "title": body.get("title", ""),
            "description": body.get("description", ""),
            "status": body.get("status", "pending"),
            "createdAt": datetime.now(timezone.utc).isoformat()
        }

        table.put_item(Item=task)

        return response(201, task)

    # GET ALL TASKS
    if method == "GET" and path.endswith("/tasks"):
        result = table.scan()

        return response(200, result.get("Items", []))

    # GET TASK BY ID
    if method == "GET" and item_id:
        result = table.get_item(Key={"ItemID": item_id})

        if "Item" not in result:
            return response(404, {"message": "Task not found"})

        return response(200, result["Item"])

    # UPDATE TASK
    if method == "PUT" and item_id:
        if not body:
            return response(400, {"message": "Request body is required"})

        allowed_fields = ["title", "description", "status"]
        updates = {k: v for k, v in body.items() if k in allowed_fields}

        if not updates:
            return response(400, {"message": "No valid fields to update"})

        expression_names = {}
        expression_values = {}
        update_expression_parts = []

        for key, value in updates.items():
            expression_names[f"#{key}"] = key
            expression_values[f":{key}"] = value
            update_expression_parts.append(f"#{key} = :{key}")

        result = table.update_item(
            Key={"ItemID": item_id},
            UpdateExpression="SET " + ", ".join(update_expression_parts),
            ExpressionAttributeNames=expression_names,
            ExpressionAttributeValues=expression_values,
            ConditionExpression="attribute_exists(ItemID)",
            ReturnValues="ALL_NEW"
        )

        return response(200, result["Attributes"])

    # DELETE TASK
    if method == "DELETE" and item_id:
        result = table.delete_item(
            Key={"ItemID": item_id},
            ReturnValues="ALL_OLD"
        )

        if not result.get("Attributes"):
            return response(404, {"message": "Task not found"})

        return response(200, {"message": "Task deleted successfully"})

    return response(400, {"message": "Invalid route or request"})


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body)
    }
