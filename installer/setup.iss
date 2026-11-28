; Inno Setup script for Sablja Alive Wallpaper. Build with:  npm run build  then  npm run installer
#define AppName "Sablja Alive Wallpaper"
#ifndef AppVersion
  #define AppVersion "1.2.1"
#endif
#define AppExe "SabljaAliveWallpaper.exe"

[Setup]
AppId={{E5A1C7D2-3B94-4F6E-8A10-9C2D7B6F4E38}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Sablja
DefaultDirName={autopf}\{#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=SabljaAliveWallpaper-Setup
SetupIconFile=..\build\icon.ico
LicenseFile=..\LICENSE
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
; tell Explorer to drop cached icons, so an upgrade with a new icon shows it right away
ChangesAssociations=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\dist\Sablja Alive Wallpaper-win32-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent
