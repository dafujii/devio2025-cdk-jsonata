#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { CdkJsonataStack } from '../lib/cdk-jsonata-stack';

const app = new cdk.App();
new CdkJsonataStack(app, 'CdkJsonataStack');
