import * as XLSX from 'xlsx';
import { ProductRow } from '../types';

export const parseFile = async (file: File): Promise<ProductRow[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Parse to JSON with header row
        const jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, { defval: "" });
        
        // Transform to ProductRow with unique IDs
        const rows: ProductRow[] = jsonData.map((row, index) => ({
          id: `row-${Date.now()}-${index}`,
          ...row
        }));

        resolve(rows);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);

    // Use readAsBinaryString for better compatibility with xlsx library in browser
    reader.readAsBinaryString(file);
  });
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};
