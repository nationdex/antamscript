import {
  AntamClient,
  AntamExtension,
  AntamFunction,
  ArgType,
  FunctionType,
} from "../../../src";

export class TestExtension extends AntamExtension {
  public name: string = "TestExtension";
  public description: string = "Test extension";
  public version: string = "1.0.0";

  public override functions = [
    {
      name: "extensionHello",
      args: ["name"],
      code: "$return[Hello, $env[name]!]",
    },
  ];

  public override nativeFunctions = [
    new AntamFunction({
      name: "extensionNative",
      description: "Returns native extension data",
      type: FunctionType.FunctionGetter,
      output: ArgType.String,
      brackets: false,
      transpile(ctx) {
        return this.success(
          ctx,
          ArgType.String,
          this.code.stringLiteral("native"),
        );
      },
    }),
  ];

  public override events = [
    AntamExtension.CreateEventHandler({
      name: "extensionReady",
      description: "Runs when this extension announces it is ready",
      listener(message: string) {
        console.log(`TestExtension event: ${message}`);
      },
    }),
  ];

  public override async init(client: AntamClient): Promise<void> {
    client.extensions.emit("extensionReady", "ready");
    await client.functions.add({
      name: "extensionPing",
      code: "$return[pong]",
    });
  }
}
