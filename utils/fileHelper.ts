export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const parseCsvToRows = (csvContent: string): string[][] => {
  // A simple parser for preview purposes. 
  // It handles basic comma separation and quoted strings crudely for visualization.
  // Real CSV parsing is complex, but this suffices for a read-only preview.
  const lines = csvContent.split(/\r?\n/);
  return lines.map(line => {
    // Regex to match CSV fields, handling quotes
    const regex = /(?:^|,)(?:"([^"]*)"|([^",]*))/g;
    const row: string[] = [];
    let match;
    while ((match = regex.exec(line)) !== null) {
      // Index 1 is quoted value, Index 2 is unquoted value
      let val = match[1] || match[2] || '';
      row.push(val.trim());
    }
    // Remove the empty match at the end if strict split created it
    if (line.trim() === '') return [];
    return row;
  }).filter(r => r.length > 0);
};
