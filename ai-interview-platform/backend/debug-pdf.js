const pdfParse = require('pdf-parse');
console.log('Type of pdfParse:', typeof pdfParse);
try {
    // Mock buffer
    const buffer = Buffer.from('test');
    // We expect it to be a function, but it might fail on invalid PDF data, which is fine.
    // We just want to ensure it IS a function.
    if (typeof pdfParse === 'function') {
        console.log('Success: pdfParse is a function');
    } else {
        console.log('Fail: pdfParse is NOT a function');
    }
} catch (e) {
    console.log('Error:', e);
}
