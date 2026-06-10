export default class Test {
  async one(req: any) {
    try {
      console.log("Test one method called");
      return {
        statusCode: 200,
        message: "Test one method executed successfully",
        result: {
          test: "one",
        },
      };
    } catch (error) {
      return error;
    }
  }
}

