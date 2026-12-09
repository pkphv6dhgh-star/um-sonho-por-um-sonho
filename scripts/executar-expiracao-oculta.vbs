
Set WshShell = CreateObject("WScript.Shell")

WshShell.CurrentDirectory = "C:\Users\dalto\OneDrive\Desktop\um-sonho-por-um-sonho"

WshShell.Run """C:\Program Files\nodejs\node.exe"" ""scripts\expire-reservations.js""", 0, False
