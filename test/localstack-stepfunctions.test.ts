import { SFN } from "@aws-sdk/client-sfn";

// LocalStackの設定
const LOCALSTACK_ENDPOINT = "http://localhost:4566";
const REGION = "us-east-1";

// AWS SDKの設定
const sfnClient = new SFN({
  endpoint: LOCALSTACK_ENDPOINT,
  region: REGION,
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test",
  },
});

// CDKでデプロイされたステートマシンの名前（cdklocal deploy後に存在する）
const FIZZBUZZ1_STATE_MACHINE_NAME = "CdkJsonataStack-FizzBuzz1";
const FIZZBUZZ2_STATE_MACHINE_NAME = "CdkJsonataStack-FizzBuzz2";

describe("LocalStack CDK Deployed Step Functions Tests", () => {
  let fizzbuzz1Arn: string;
  let fizzbuzz2Arn: string;

  beforeAll(async () => {
    try {
      // CDKでデプロイされたステートマシンのARNを取得
      const listResponse = await sfnClient.listStateMachines({});

      const fizzbuzz1StateMachine = listResponse.stateMachines?.find((sm) =>
        sm.name?.includes(FIZZBUZZ1_STATE_MACHINE_NAME)
      );
      const fizzbuzz2StateMachine = listResponse.stateMachines?.find((sm) =>
        sm.name?.includes(FIZZBUZZ2_STATE_MACHINE_NAME)
      );

      if (!fizzbuzz1StateMachine) {
        throw new Error(
          `FizzBuzz1ステートマシンが見つかりません: ${FIZZBUZZ1_STATE_MACHINE_NAME}`
        );
      }
      if (!fizzbuzz2StateMachine) {
        throw new Error(
          `FizzBuzz2ステートマシンが見つかりません: ${FIZZBUZZ2_STATE_MACHINE_NAME}`
        );
      }

      fizzbuzz1Arn = fizzbuzz1StateMachine.stateMachineArn!;
      fizzbuzz2Arn = fizzbuzz2StateMachine.stateMachineArn!;

      console.log("CDKでデプロイされたステートマシンを発見しました:");
      console.log(`FizzBuzz1: ${fizzbuzz1Arn}`);
      console.log(`FizzBuzz2: ${fizzbuzz2Arn}`);
    } catch (error) {
      console.error(
        "CDKでデプロイされたステートマシンの取得に失敗しました:",
        error
      );
      console.error("cdklocal deployが実行されていることを確認してください");
      throw error;
    }
  });

  describe("FizzBuzz1 State Machine (CDK Deployed)", () => {
    it("should execute successfully and return FizzBuzz results for numbers 1-1000", async () => {
      // FizzBuzz1は入力を受け取らず、1-1000の配列を内部で生成する
      const input = {};

      const executionResponse = await sfnClient.startExecution({
        stateMachineArn: fizzbuzz1Arn,
        input: JSON.stringify(input),
        name: `fizzbuzz1-test-${Date.now()}`,
      });

      expect(executionResponse.executionArn).toBeDefined();

      // 実行が完了するまで待機
      let executionStatus = "RUNNING";
      let executionResult: any;
      let attempts = 0;
      const maxAttempts = 60; // 最大60秒待機

      while (executionStatus === "RUNNING" && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;

        const describeResponse = await sfnClient.describeExecution({
          executionArn: executionResponse.executionArn!,
        });

        executionStatus = describeResponse.status!;
        if (executionStatus === "SUCCEEDED") {
          executionResult = JSON.parse(describeResponse.output!);
        } else if (executionStatus === "FAILED") {
          console.error("実行が失敗しました:", describeResponse);
          break;
        }
      }

      expect(executionStatus).toBe("SUCCEEDED");
      expect(executionResult).toBeDefined();
      expect(executionResult.output).toBeDefined();

      // 結果の検証
      const output = executionResult.output;
      expect(Array.isArray(output)).toBe(true);
      expect(output.length).toBe(1000);

      // 特定の値の検証
      expect(output[2]).toBe("Fizz"); // 3番目（インデックス2）は3でFizz
      expect(output[4]).toBe("Buzz"); // 5番目（インデックス4）は5でBuzz
      expect(output[14]).toBe("FizzBuzz"); // 15番目（インデックス14）は15でFizzBuzz
      expect(output[0]).toBe(1); // 1番目（インデックス0）は1
      expect(output[6]).toBe(7); // 7番目（インデックス6）は7
    }, 120000); // 2分のタイムアウト
  });

  describe("FizzBuzz2 State Machine (CDK Deployed)", () => {
    it("should execute successfully using JSONata map function", async () => {
      const input = { test: true };

      const executionResponse = await sfnClient.startExecution({
        stateMachineArn: fizzbuzz2Arn,
        input: JSON.stringify(input),
        name: `fizzbuzz2-test-${Date.now()}`,
      });

      expect(executionResponse.executionArn).toBeDefined();

      // 実行が完了するまで待機
      let executionStatus = "RUNNING";
      let executionResult: any;
      let attempts = 0;
      const maxAttempts = 60;

      while (executionStatus === "RUNNING" && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;

        const describeResponse = await sfnClient.describeExecution({
          executionArn: executionResponse.executionArn!,
        });

        executionStatus = describeResponse.status!;
        if (executionStatus === "SUCCEEDED") {
          executionResult = JSON.parse(describeResponse.output!);
        }
      }

      expect(executionStatus).toBe("SUCCEEDED");
      expect(executionResult).toBeDefined();
      expect(executionResult.output).toBeDefined();

      // JSONataの結果が配列であることを確認
      expect(Array.isArray(executionResult.output)).toBe(true);
      expect(executionResult.output.length).toBe(1000);

      // 基本的なFizzBuzzロジックの検証
      expect(executionResult.output[2]).toBe("Fizz"); // 3
      expect(executionResult.output[4]).toBe("Buzz"); // 5
      expect(executionResult.output[14]).toBe("FizzBuzz"); // 15
      expect(executionResult.output[0]).toBe(1); // 1
    }, 120000);
  });
});
