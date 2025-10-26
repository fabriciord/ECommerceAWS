import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from "aws-lambda";

export async function handler(event: APIGatewayProxyEvent,
  context: Context): Promise<APIGatewayProxyResult> {

  const lambdaRequestId = context.awsRequestId;
  const apiRequestId = event.requestContext.requestId;
  console.log(`API Gateway RequestId: ${apiRequestId}, Lambda RequestId: ${lambdaRequestId}`);
  if (event.resource === "/products") {
    console.log("ADMIN - Handling /products request");
    return {
      statusCode: 201,
      body: JSON.stringify({
        message: "POST /products",
      }),
    };
  } else if (event.resource === "/products/{id}") {
    const productId = event.pathParameters!.id as string;
    if (event.httpMethod === "PUT") {
      console.log(`ADMIN - Handling /products/${productId} PUT request`);
      return {
        statusCode: 200,
        body: JSON.stringify({
          message: `PUT /products/${productId}`,
        }),
      };
    } else if (event.httpMethod === "DELETE") {
      console.log(`ADMIN - Handling /products/${productId} DELETE request`);
      return {
        statusCode: 200,
        body: JSON.stringify({
          message: `DELETE /products/${productId}`,
        }),
      };
    }
  }
  return {
    statusCode: 400,
    body: JSON.stringify({
      message: "Bad Request",
    }),
  };
}