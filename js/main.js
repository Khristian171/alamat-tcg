/* Alamat TCG - start-up. Loaded last: shows the main menu over an idle board. */
if(typeof window!=="undefined"&&typeof process==="undefined"){addEventListener("resize",fit);initDnD();initMenu();newGame({idle:true});mmOpen("main")}
