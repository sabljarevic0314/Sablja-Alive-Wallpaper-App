; Inno Setup script for the native (Rust) Sablja Alive Wallpaper. Build with:  native\tools\installer.ps1
; Same AppId, folder and exe name as the Electron 2.0 installer, so it upgrades that version in place.
#define AppName "Sablja Alive Wallpaper"
#ifndef AppVersion
  #error Build this with native\tools\installer.ps1
#endif
#define AppExe "SabljaAliveWallpaper.exe"

[Setup]
AppId={{E5A1C7D2-3B94-4F6E-8A10-9C2D7B6F4E38}
AppName={#AppName}
AppVersion={#AppVersion}
VersionInfoVersion={#AppVersion}
AppPublisher=Sablja
DefaultDirName={autopf}\{#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
OutputDir=..\target\installer
OutputBaseFilename=SabljaAliveWallpaper-Setup
SetupIconFile=..\..\assets\icon.ico
LicenseFile=..\..\LICENSE
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
; tell Explorer to drop cached icons, so an upgrade with a new icon shows it right away
ChangesAssociations=yes

[Languages]
; Inno Setup ships no Chinese or Serbo-Croatian texts: those users get the English installer, the app itself follows Windows
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "german"; MessagesFile: "compiler:Languages\German.isl"
Name: "french"; MessagesFile: "compiler:Languages\French.isl"
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "portuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"
Name: "italian"; MessagesFile: "compiler:Languages\Italian.isl"
Name: "polish"; MessagesFile: "compiler:Languages\Polish.isl"
Name: "turkish"; MessagesFile: "compiler:Languages\Turkish.isl"
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"
Name: "korean"; MessagesFile: "compiler:Languages\Korean.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

; what the Electron version (2.0 and older) left in the folder: only its own files, by name
[InstallDelete]
Type: filesandordirs; Name: "{app}\resources"
Type: filesandordirs; Name: "{app}\locales"
Type: files; Name: "{app}\chrome_100_percent.pak"
Type: files; Name: "{app}\chrome_200_percent.pak"
Type: files; Name: "{app}\resources.pak"
Type: files; Name: "{app}\d3dcompiler_47.dll"
Type: files; Name: "{app}\dxcompiler.dll"
Type: files; Name: "{app}\dxil.dll"
Type: files; Name: "{app}\electron_wer.dll"
Type: files; Name: "{app}\ffmpeg.dll"
Type: files; Name: "{app}\libEGL.dll"
Type: files; Name: "{app}\libGLESv2.dll"
Type: files; Name: "{app}\vk_swiftshader.dll"
Type: files; Name: "{app}\vk_swiftshader_icd.json"
Type: files; Name: "{app}\vulkan-1.dll"
Type: files; Name: "{app}\icudtl.dat"
Type: files; Name: "{app}\snapshot_blob.bin"
Type: files; Name: "{app}\v8_context_snapshot.bin"
Type: files; Name: "{app}\LICENSES.chromium.html"
Type: files; Name: "{app}\version"

[Files]
Source: "..\target\installer-files\*"; DestDir: "{app}"; Flags: ignoreversion

[Registry]
; the app writes "start with Windows" itself; the uninstaller takes it away again
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: none; ValueName: "com.sablja.alivewallpaper"; Flags: uninsdeletevalue dontcreatekey

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
Filename: "{app}\{#AppExe}"; Parameters: "--quit"; Flags: runhidden; RunOnceId: "quit"

; Close the running app before its files are replaced. Version 2.0 (Electron) refuses the normal request, so it has to be ended.
; Settings are saved the moment they change: nothing is lost.
[Code]
function FindWindowW(ClassName: String; WindowName: Cardinal): HWND; external 'FindWindowW@user32.dll stdcall';

function PrepareToInstall(var NeedsRestart: Boolean): String;
var W: HWND; I, R: Integer;
begin
  W := FindWindowW('SabljaAliveWallpaperMain', 0);
  if W <> 0 then begin
    PostMessage(W, 16 { WM_CLOSE }, 0, 0);
    I := 0;
    while (I < 50) and (FindWindowW('SabljaAliveWallpaperMain', 0) <> 0) do begin Sleep(100); I := I + 1; end;
    Sleep(700);
  end;
  Exec(ExpandConstant('{sys}\taskkill.exe'), '/F /T /IM {#AppExe}', '', SW_HIDE, ewWaitUntilTerminated, R);
  Sleep(500);
  Result := '';
end;

[UninstallDelete]
; the settings window's web cache (settings.json in %APPDATA% stays, as before)
Type: filesandordirs; Name: "{localappdata}\{#AppName}\WebView2"
Type: dirifempty; Name: "{localappdata}\{#AppName}"
