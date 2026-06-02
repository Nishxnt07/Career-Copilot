import pdfParse from 'pdf-parse';

export async function parseResumePDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(buffer);
    return data.text?.trim() || '';
  } catch (err) {
    console.error('PDF parse error:', err);
    return '';
  }
}
