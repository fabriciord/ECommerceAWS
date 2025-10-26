import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as cdk from 'aws-cdk-lib';
import * as dynamoDb from 'aws-cdk-lib/aws-dynamodb';

import { Construct } from 'constructs';

export class ProductsAppStack extends cdk.Stack {
  public readonly productsFetchHandler: lambdaNodejs.NodejsFunction;
  public readonly productsAdminHandler: lambdaNodejs.NodejsFunction;

  public readonly productsTable: dynamoDb.Table;
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    this.productsTable = new dynamoDb.Table(this, 'ProductsTable', {
      tableName: 'Products',
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      partitionKey: {
        name: 'id',
        type: dynamoDb.AttributeType.STRING
      },
      billingMode: dynamoDb.BillingMode.PROVISIONED,
      readCapacity: 1,
      writeCapacity: 1,
    });

    this.productsFetchHandler = new lambdaNodejs.NodejsFunction(this, 'ProductsFetchHandler', {
      functionName: 'ProductsFetchFunction',
      entry: 'lambda/products/productsFetchFunction.ts',
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 512,
      timeout: cdk.Duration.seconds(5),
      bundling: {
        minify: true,
        sourceMap: false
      },
      environment: {
        PRODUCTS_DDB: this.productsTable.tableName,
      },
    });
    
    this.productsTable.grantReadData(this.productsFetchHandler);
    
    this.productsAdminHandler = new lambdaNodejs.NodejsFunction(this, 'ProductsAdminHandler', {
      functionName: 'ProductsAdminFunction',
      entry: 'lambda/products/productsAdminFunction.ts',
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 512,
      timeout: cdk.Duration.seconds(5),
      bundling: {
        minify: true,
        sourceMap: false
      },
      environment: {
        PRODUCTS_DDB: this.productsTable.tableName,
      },
    });

    this.productsTable.grantWriteData(this.productsAdminHandler);
  }
}