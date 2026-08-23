export class PathsUtils {
  static generateRandomName(): string {
    // Варианты:
    // 1. UUID (самый простой)
    return crypto.randomUUID();

    // 2. Короткая строка из букв и цифр
    // return Math.random().toString(36).substring(2, 15);

    // 3. Timestamp + случайное число
    // return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
  }

  static buildFileName(fileName: string): string {
    // 1. Извлекаем расширение файла
    const extension = fileName.includes('.') ? fileName.split('.').pop() : '';

    // 2. Извлекаем оригинальное имя (без расширения) и очищаем от небезопасных символов
    const originalName = (extension ? fileName.slice(0, -(extension.length + 1)) : fileName).replace(
      /[^a-zA-Z0-9-_]/g,
      '_'
    );

    // 3. Генерируем случайное имя (без расширения)
    const randomName = PathsUtils.generateRandomName(); // или crypto.randomUUID()

    // 4. Формируем новое имя: оригинальное_имя-случайное_имя.расширение
    const baseName = `${originalName}-${randomName}`;
    return extension ? `${baseName}.${extension}` : baseName;
  }
}