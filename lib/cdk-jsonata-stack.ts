import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";
import * as sfn from "aws-cdk-lib/aws-stepfunctions";
import * as path from "path";

export class CdkJsonataStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new sfn.StateMachine(this, "FizzBuzz1", {
      definitionBody: sfn.DefinitionBody.fromFile(
        path.join(__dirname, "./asl/fizzbuzz1.asl.json")
      ),
    });

    new sfn.StateMachine(this, "FizzBuzz2", {
      definitionBody: sfn.DefinitionBody.fromFile(
        path.join(__dirname, "./asl/fizzbuzz2.asl.json")
      ),
    });

    new sfn.StateMachine(this, "Wareki", {
      definitionBody: sfn.DefinitionBody.fromFile(
        path.join(__dirname, "./asl/wareki.asl.json")
      ),
    });

    new sfn.StateMachine(this, "LeapYear", {
      definitionBody: sfn.DefinitionBody.fromFile(
        path.join(__dirname, "./asl/leapyear.asl.json")
      ),
    });
  }
}
