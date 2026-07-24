/**
 * ============================================================
 *  SIPAS — Google Apps Script
 *  Tempel kode ini di: https://script.google.com
 *  Lalu deploy sebagai Web App (lihat PANDUAN.md)
 * ============================================================
 */

// ID Folder Google Drive tujuan upload
var FOLDER_ID = "1GdP4NEgd-qiONXiMd1cxEIPBSeSLHeT3";

// Handle POST request dari web app
function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);

    var base64Data = payload.fileData;
    var fileName   = payload.fileName;
    var mimeType   = payload.mimeType;
    var nama       = payload.nama;
    var nip        = payload.nip;
    var unit       = payload.unit;
    var tahun      = payload.tahun;

    // Decode base64 menjadi bytes
    var bytes = Utilities.base64Decode(base64Data);
    var blob  = Utilities.newBlob(bytes, mimeType, fileName);

    // Simpan ke folder Drive
    var folder = DriveApp.getFolderById(FOLDER_ID);
    var file   = folder.createFile(blob);

    // Set agar siapa pun yang punya link bisa lihat (opsional)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Tambahkan deskripsi pada file
    file.setDescription(
      "SPT Tahunan ASN\n" +
      "Nama  : " + nama + "\n" +
      "NIP   : " + nip  + "\n" +
      "Unit  : " + unit + "\n" +
      "Tahun : " + tahun
    );

    return buildResponse({
      status  : "success",
      fileId  : file.getId(),
      fileUrl : file.getUrl(),
      message : "File berhasil diunggah"
    });

  } catch (err) {
    return buildResponse({
      status  : "error",
      message : err.toString()
    });
  }
}

// Handle GET — test apakah web app aktif
function doGet(e) {
  return buildResponse({ status: "ok", message: "SIPAS Web App aktif." });
}

// Helper buat response dengan CORS header
function buildResponse(data) {
  var output = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}
