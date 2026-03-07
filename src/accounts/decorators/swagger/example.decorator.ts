import { applyDecorators, Type } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiResponse } from "@nestjs/swagger";

export const ExampleDecorator = (example: any) => {
  return applyDecorators(
    ApiOkResponse({
      description: "Success",
      schema: {
        type: "object",
        properties: {
          data: {
            type: "object",
            example: example,
          },
        },
      },
    }),
  );
};