/**
 * Date / time picker for the "Video_Upload_Path" sheet (user, 2026-11-18; split into Date + times 2026-11-20).
 * Paste this whole file into the sheet: Extensions > Apps Script > Code.gs, Save, reload the sheet.
 * Then: click a cell in column X (Date) or in Y-AB (YouTube Long, YT Short, Insta Short, Facebook times) >
 * menu "Upload time" > "Pick date / time". Date column = a date picker, time columns = a time picker
 * (quick 5 PM / 6 PM buttons). Several cells selected = the same value in all of them.
 * Google does not let a script open a window by itself on a click, so the menu opens it.
 */
var DATE_COL = 24;  // X
var FIRST_TIME_COL = 25; // Y
var LAST_TIME_COL = 28;  // AB

function onOpen() {
  SpreadsheetApp.getUi().createMenu("📅 Upload time")
    .addItem("Pick date / time", "showUploadTimePicker")
    .addToUi();
}

function mode_(range) {  // "date", "time" or "" (not allowed)
  if (!range || range.getRow() < 2) return "";
  if (range.getColumn() === DATE_COL && range.getLastColumn() === DATE_COL) return "date";
  if (range.getColumn() >= FIRST_TIME_COL && range.getLastColumn() <= LAST_TIME_COL) return "time";
  return "";
}

function showUploadTimePicker() {
  var range = SpreadsheetApp.getActiveRange();
  var mode = mode_(range);
  if (!mode) {
    SpreadsheetApp.getUi().alert("Select cells only in column X (Date) or only in Y to AB (the times), row 2 or below.");
    return;
  }
  var html = HtmlService.createHtmlOutput(pickerHtml_(mode, currentValue_(range, mode))).setWidth(300).setHeight(mode === "time" ? 210 : 160);
  SpreadsheetApp.getUi().showModalDialog(html, mode === "date" ? "Upload date" : "Upload time");
}

function saveUpload(mode, value) {  // date: "2026-11-20", time: "17:00"
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var range = SpreadsheetApp.getActiveRange();
  if (mode_(range) !== mode) throw new Error("Select the cells again, then pick.");
  var cell;
  if (mode === "date") {
    cell = Utilities.parseDate(value, ss.getSpreadsheetTimeZone(), "yyyy-MM-dd");
    range.setNumberFormat("d mmm yyyy");
  } else {
    var p = value.split(":");
    cell = (Number(p[0]) * 60 + Number(p[1])) / 1440;  // a time of day as a fraction of 24 h
    range.setNumberFormat("h:mm am/pm");
  }
  range.setValues(range.getValues().map(function (row) { return row.map(function () { return cell; }); }));
}

function currentValue_(range, mode) {  // the cell's value for the picker, or tomorrow / 5:00 PM
  var tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  var v = range.getCell(1, 1).getValue();
  if (mode === "date") {
    if (!(v instanceof Date)) v = new Date(new Date().getTime() + 24 * 3600 * 1000);
    return Utilities.formatDate(v, tz, "yyyy-MM-dd");
  }
  if (typeof v === "number" && v >= 0 && v < 1) {
    var m = Math.round(v * 1440);
    return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + (m % 60)).slice(-2);
  }
  return "17:00";
}

function pickerHtml_(mode, value) {
  var quick = mode === "time" ? '<div style="margin:10px 0">Quick time: ' +
    '<button onclick="document.getElementById(\'t\').value=\'17:00\'">5:00 PM</button> ' +
    '<button onclick="document.getElementById(\'t\').value=\'18:00\'">6:00 PM</button></div>' : '<div style="height:10px"></div>';
  return '<div style="font-family:Arial,sans-serif;font-size:14px">' +
    '<input id="t" type="' + mode + '" value="' + value + '" style="font-size:16px;padding:6px;width:100%;box-sizing:border-box">' +
    quick +
    '<button id="s" onclick="save()" style="background:#1a73e8;color:#fff;border:0;padding:8px 18px;border-radius:4px">Save</button> ' +
    '<button onclick="google.script.host.close()">Cancel</button>' +
    '<div id="m" style="color:#c62828;margin-top:8px"></div></div>' +
    '<script>' +
    'function save(){var v=document.getElementById("t").value;if(!v){document.getElementById("m").textContent="Pick a value";return;}' +
    'document.getElementById("s").disabled=true;' +
    'google.script.run.withSuccessHandler(function(){google.script.host.close();})' +
    '.withFailureHandler(function(e){document.getElementById("s").disabled=false;document.getElementById("m").textContent=e.message;})' +
    '.saveUpload("' + mode + '",v);}' +
    '</script>';
}
