export class PathsUtils {
  static generateRandomName(): string {
    return crypto.randomUUID();
  }

  static buildFileName(fileName: string): string {
    const extension = fileName.includes('.') ? fileName.split('.').pop() : '';
    const originalName = (extension ? fileName.slice(0, -(extension.length + 1)) : fileName).replace(
      /[^a-zA-Z0-9-_]/g,
      '_'
    );

    const randomName = PathsUtils.generateRandomName(); // или crypto.randomUUID()

    const baseName = `${originalName}-${randomName}`;
    return extension ? `${baseName}.${extension}` : baseName;
  }
}
