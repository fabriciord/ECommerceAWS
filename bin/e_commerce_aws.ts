#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';

import { ProductsAppStack } from '../lib/productsApp-stack';
import { EcommerceApiStack } from '../lib/ecommerceApi-stack';

const app = new cdk.App();

const env: cdk.Environment = {
  account: '207550416923',
  region: 'us-east-1',
};

const tags = {
  const: 'ECommerce',
  team: 'GrOMEtiS',
};

const productsAppStack = new ProductsAppStack(app, 'ProductsAppStack', {
  tags: tags,
  env: env,
});

const eCommerceApiStack = new EcommerceApiStack(app, 'ECommerceApiStack', {
  productsFetchHandler: productsAppStack.productsFetchHandler,
  productsAdminHandler: productsAppStack.productsAdminHandler,
  tags: tags,
  env: env,
});

eCommerceApiStack.addDependency(productsAppStack);