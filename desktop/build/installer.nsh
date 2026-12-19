; Amplio: the program keeps its notebooks, documents and caches in $INSTDIR\data (see main.js).
; electron-builder's uninstall step, also run silently before an update, normally deletes the whole of $INSTDIR:
; here it deletes everything but that folder. On a real uninstall it asks whether to delete the notebooks too
; (no by default, and no when run silently).
!macro customRemoveFiles
  SetOutPath $TEMP
  FindFirst $R1 $R2 "$INSTDIR\*.*"
  amplio_loop:
    StrCmp $R2 "" amplio_done
    StrCmp $R2 "." amplio_next
    StrCmp $R2 ".." amplio_next
    StrCmp $R2 "data" amplio_next
    IfFileExists "$INSTDIR\$R2\*.*" 0 amplio_file
      RMDir /r "$INSTDIR\$R2"
      Goto amplio_next
    amplio_file:
      Delete "$INSTDIR\$R2"
    amplio_next:
    FindNext $R1 $R2
    Goto amplio_loop
  amplio_done:
  FindClose $R1
  ${ifNot} ${isUpdated}
    IfFileExists "$INSTDIR\data\*.*" 0 amplio_kept
      MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Supprimer aussi les cahiers et documents d'Amplio (dossier $INSTDIR\data) ?$\r$\n$\r$\nChoisissez Non pour les garder : une prochaine installation dans ce dossier les retrouvera." /SD IDNO IDNO amplio_kept
      RMDir /r "$INSTDIR\data"
    amplio_kept:
  ${endIf}
  RMDir $INSTDIR
!macroend
