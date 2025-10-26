import * as cdk from 'aws-cdk-lib';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cwlogs from 'aws-cdk-lib/aws-logs';

import { Construct } from 'constructs';

interface EcommerceApiStackProps extends cdk.StackProps {
  productsFetchHandler: lambdaNodejs.NodejsFunction;
  productsAdminHandler: lambdaNodejs.NodejsFunction;
}

export class EcommerceApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: EcommerceApiStackProps) {
    super(scope, id, props);
    
    const logGroup = new cwlogs.LogGroup(this, 'ECommerceApiLogs');
    const api = new apigateway.RestApi(this, 'ECommerceApi', {
      restApiName: 'ECommerceApi',
      description: 'This service serves ecommerce products.',
      cloudWatchRole: true,
      deployOptions: {
        accessLogDestination: new apigateway.LogGroupLogDestination(logGroup),
        accessLogFormat: apigateway.AccessLogFormat.jsonWithStandardFields({
          httpMethod: true,
          ip: true,
          protocol: true,
          requestTime: true,
          resourcePath: true,
          responseLength: true,
          status: true,
          caller: true,
          user: true,
        }),
        stageName: 'dev',
      },
    });
    const productsFetchIntegration = new apigateway.LambdaIntegration(props.productsFetchHandler);

    // "/products"
    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', productsFetchIntegration);

    // "/products/{id}"
    const productResource = productsResource.addResource('{id}');
    productResource.addMethod('GET', new apigateway.LambdaIntegration(props.productsFetchHandler));
    // productResource.addMethod('PUT', new apigateway.LambdaIntegration(props.productsAdminHandler));
    // productResource.addMethod('DELETE', new apigateway.LambdaIntegration(props.productsAdminHandler));

    const productsAdminIntegration = new apigateway.LambdaIntegration(props.productsAdminHandler);
    // Post /products
    productsResource.addMethod('POST', productsAdminIntegration);
    
    // Put /products/{id}
    productResource.addMethod('PUT', productsAdminIntegration);

    // Delete /products/{id}
    productResource.addMethod('DELETE', productsAdminIntegration);
  }
}