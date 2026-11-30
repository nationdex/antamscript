import { AntamClient, AntamExtension } from "../../../src";

export class TestExtension extends AntamExtension {
  public name: string = "TestExtension";
  public description: string = "Test extension";
  public version: string = "1.0.0";

  public init(client?: AntamClient): void | Promise<void> {}
}
