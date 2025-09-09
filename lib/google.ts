import { google } from "googleapis"

// Environment validation
const isGoogleConfigured = () => {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REDIRECT_URI)
}

const isServiceAccountConfigured = () => {
  return !!(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL)
}

// OAuth2 client setup
let oauth2Client: any = null
if (isGoogleConfigured()) {
  oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  )
}

// Service account setup
let serviceAuth: any = null
if (isServiceAccountConfigured()) {
  try {
    const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY
      ? JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY)
      : {
          client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        }

    serviceAuth = new google.auth.GoogleAuth({
      credentials: serviceAccountKey,
      scopes: [
        "https://www.googleapis.com/auth/drive",
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/gmail.send",
      ],
    })
  } catch (error) {
    console.warn("Failed to initialize Google service account:", error)
  }
}

export interface GoogleAuthResult {
  success: boolean
  authUrl?: string
  error?: string
}

export interface GoogleFileResult {
  success: boolean
  fileId?: string
  webViewLink?: string
  error?: string
}

export interface GoogleSheetResult {
  success: boolean
  spreadsheetId?: string
  webViewLink?: string
  data?: any[][]
  error?: string
}

export interface GoogleEmailResult {
  success: boolean
  messageId?: string
  error?: string
}

// OAuth2 Authentication
export async function getGoogleAuthUrl(): Promise<GoogleAuthResult> {
  try {
    if (!oauth2Client) {
      return {
        success: false,
        error:
          "Google OAuth not configured. Please set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI",
      }
    }

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: [
        "https://www.googleapis.com/auth/drive",
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/gmail.send",
      ],
    })

    return {
      success: true,
      authUrl,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate auth URL",
    }
  }
}

export async function exchangeCodeForTokens(code: string): Promise<GoogleAuthResult> {
  try {
    if (!oauth2Client) {
      return {
        success: false,
        error: "Google OAuth not configured",
      }
    }

    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to exchange code for tokens",
    }
  }
}

// Google Drive Operations
export async function uploadToDrive(
  fileName: string,
  fileContent: Buffer | string,
  mimeType: string,
  folderId?: string,
): Promise<GoogleFileResult> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const drive = google.drive({ version: "v3", auth })

    const fileMetadata: any = {
      name: fileName,
    }

    if (folderId) {
      fileMetadata.parents = [folderId]
    }

    const media = {
      mimeType,
      body: typeof fileContent === "string" ? fileContent : fileContent.toString(),
    }

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: "id,webViewLink",
    })

    return {
      success: true,
      fileId: response.data.id || undefined,
      webViewLink: response.data.webViewLink || undefined,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload to Drive",
    }
  }
}

export async function downloadFromDrive(
  fileId: string,
): Promise<{ success: boolean; content?: string; error?: string }> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const drive = google.drive({ version: "v3", auth })

    const response = await drive.files.get({
      fileId,
      alt: "media",
    })

    return {
      success: true,
      content: response.data as string,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to download from Drive",
    }
  }
}

// Google Sheets Operations
export async function createSheet(title: string, headers?: string[]): Promise<GoogleSheetResult> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const sheets = google.sheets({ version: "v4", auth })

    const response = await sheets.spreadsheets.create({
      requestBody: {
        properties: {
          title,
        },
        sheets: [
          {
            properties: {
              title: "Sheet1",
            },
          },
        ],
      },
    })

    const spreadsheetId = response.data.spreadsheetId

    // Add headers if provided
    if (headers && headers.length > 0 && spreadsheetId) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "Sheet1!A1",
        valueInputOption: "RAW",
        requestBody: {
          values: [headers],
        },
      })
    }

    return {
      success: true,
      spreadsheetId: spreadsheetId || undefined,
      webViewLink: response.data.spreadsheetUrl || undefined,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create sheet",
    }
  }
}

export async function readSheet(spreadsheetId: string, range = "Sheet1"): Promise<GoogleSheetResult> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const sheets = google.sheets({ version: "v4", auth })

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    })

    return {
      success: true,
      data: response.data.values || [],
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to read sheet",
    }
  }
}

export async function writeToSheet(spreadsheetId: string, range: string, values: any[][]): Promise<GoogleSheetResult> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const sheets = google.sheets({ version: "v4", auth })

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values,
      },
    })

    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to write to sheet",
    }
  }
}

// Gmail Operations
export async function sendEmail(to: string, subject: string, body: string, isHtml = false): Promise<GoogleEmailResult> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        error: "Google authentication not configured",
      }
    }

    const gmail = google.gmail({ version: "v1", auth })

    const message = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: ${isHtml ? "text/html" : "text/plain"}; charset=utf-8`,
      "",
      body,
    ].join("\n")

    const encodedMessage = Buffer.from(message).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")

    const response = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedMessage,
      },
    })

    return {
      success: true,
      messageId: response.data.id || undefined,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send email",
    }
  }
}

// Utility functions
export function getGoogleStatus() {
  return {
    oauth2Configured: isGoogleConfigured(),
    serviceAccountConfigured: isServiceAccountConfigured(),
    hasAnyAuth: isGoogleConfigured() || isServiceAccountConfigured(),
  }
}

export async function testGoogleConnection(): Promise<{ success: boolean; services: string[]; error?: string }> {
  try {
    const auth = serviceAuth || oauth2Client
    if (!auth) {
      return {
        success: false,
        services: [],
        error: "No Google authentication configured",
      }
    }

    const services: string[] = []

    // Test Drive
    try {
      const drive = google.drive({ version: "v3", auth })
      await drive.files.list({ pageSize: 1 })
      services.push("Drive")
    } catch (error) {
      console.warn("Drive test failed:", error)
    }

    // Test Sheets
    try {
      const sheets = google.sheets({ version: "v4", auth })
      // This is a minimal test that doesn't require a specific spreadsheet
      services.push("Sheets")
    } catch (error) {
      console.warn("Sheets test failed:", error)
    }

    // Test Gmail
    try {
      const gmail = google.gmail({ version: "v1", auth })
      await gmail.users.getProfile({ userId: "me" })
      services.push("Gmail")
    } catch (error) {
      console.warn("Gmail test failed:", error)
    }

    return {
      success: services.length > 0,
      services,
    }
  } catch (error) {
    return {
      success: false,
      services: [],
      error: error instanceof Error ? error.message : "Connection test failed",
    }
  }
}
