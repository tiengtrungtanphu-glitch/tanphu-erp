
/**
 * Dịch vụ đồng bộ Google Sheets
 * Sử dụng Google API Client Library (gapi)
 * Lưu ý: Cần Client ID và API Key từ Google Cloud Console
 */

const CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID';
const API_KEY = 'YOUR_GOOGLE_API_KEY';
const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/sheets/v4/rest"];
const SCOPES = "https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file";

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

// Hàm khởi tạo thư viện Google
export async function initGoogleApi() {
  return new Promise((resolve) => {
    const script1 = document.createElement('script');
    script1.src = "https://apis.google.com/js/api.js";
    script1.onload = () => {
      gapi.load('client', async () => {
        await gapi.client.init({
          apiKey: API_KEY,
          discoveryDocs: DISCOVERY_DOCS,
        });
        gapiInited = true;
        checkInit(resolve);
      });
    };
    document.body.appendChild(script1);

    const script2 = document.createElement('script');
    script2.src = "https://accounts.google.com/gsi/client";
    script2.onload = () => {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '', // Sẽ được set khi gọi
      });
      gisInited = true;
      checkInit(resolve);
    };
    document.body.appendChild(script2);
  });
}

function checkInit(resolve: any) {
  if (gapiInited && gisInited) resolve(true);
}

export async function syncToGoogleSheets(data: any) {
  return new Promise(async (resolve, reject) => {
    try {
      tokenClient.callback = async (resp: any) => {
        if (resp.error !== undefined) {
          reject(resp);
          return;
        }
        
        // Thực hiện đồng bộ sau khi có Token
        try {
          let spreadsheetId = localStorage.getItem('google_spreadsheet_id');
          
          if (!spreadsheetId) {
            // 1. Tạo file mới
            const response = await gapi.client.sheets.spreadsheets.create({
              resource: { properties: { title: "TanPhuERP_Backup_Data" } },
            });
            spreadsheetId = response.result.spreadsheetId;
            localStorage.setItem('google_spreadsheet_id', spreadsheetId!);
          }

          // 2. Ghi dữ liệu vào các tab
          const sheets = [
            { tab: "students", rows: data.students },
            { tab: "classes", rows: data.classes },
            { tab: "teachers", rows: data.teachers },
            { tab: "finance", rows: data.transactions },
            { tab: "vip", rows: data.vipMembers || [] }
          ];

          for (const sheet of sheets) {
            await writeToSheet(spreadsheetId!, sheet.tab, sheet.rows);
          }
          
          resolve(true);
        } catch (err) {
          reject(err);
        }
      };

      if (gapi.client.getToken() === null) {
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } else {
        tokenClient.requestAccessToken({ prompt: '' });
      }
    } catch (err) {
      reject(err);
    }
  });
}

async function writeToSheet(spreadsheetId: string, tab: string, rows: any[]) {
  if (rows.length === 0) return;

  // Lấy tiêu đề từ keys của object đầu tiên
  const headers = Object.keys(rows[0]);
  const values = [
    headers,
    ...rows.map(row => headers.map(header => {
      const val = row[header];
      return typeof val === 'object' ? JSON.stringify(val) : val;
    }))
  ];

  try {
    // Thử tạo tab nếu chưa có
    await gapi.client.sheets.spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId,
      resource: {
        requests: [{ addSheet: { properties: { title: tab } } }]
      }
    });
  } catch (e) { /* Tab already exists */ }

  // Ghi đè dữ liệu
  await gapi.client.sheets.spreadsheets.values.update({
    spreadsheetId: spreadsheetId,
    range: `${tab}!A1`,
    valueInputOption: 'RAW',
    resource: { values: values },
  });
}

declare var gapi: any;
declare var google: any;
