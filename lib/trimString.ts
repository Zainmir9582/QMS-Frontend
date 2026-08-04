function trimStrings(data: Record<string, any>): Record<string, any> {
  return Object.entries(data).reduce((acc, [key, value]) => {
    if (typeof value === "string") {
      acc[key] = value.trim();
    } else if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    ) {
      acc[key] = trimStrings(value); // Recursively trim nested objects
    } else {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, any>);
}
export default trimStrings;
