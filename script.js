function seeres() {
    var g1 = document.getElementById("P1").value;
    var g2 = document.getElementById("P2").value;
    if (g1 == "none" || g2 == "none") {
        document.getElementById("bad").innerHTML = "Please select both parents' genes.";
        return;
    }
    window.location.href = "list.html?g1=" + encodeURIComponent(g1) + "&g2=" + encodeURIComponent(g2);
}

window.addEventListener("load", function() {
    if (window.location.pathname.endsWith("list.html")) {
        const params = new URLSearchParams(window.location.search);
        const g1 = params.get("g1");
        const g2 = params.get("g2");
        if (g1 && g2) {
            if (g1 == "GG" && g2 == "GG") {
                document.getElementById("pos1").innerHTML = "G-100%";
            } else if ((g1 == "GG" && g2 == "Gg") || (g1 == "Gg" && g2 == "GG")) {
                document.getElementById("pos1").innerHTML = "G-100%";
            } else if ((g1 == "gg" && g2 == "Gg")||(g1 == "Gg" && g2 == "gg")) {
                document.getElementById("pos1").innerHTML = "G-50%";
                document.getElementById("pos2").innerHTML = "g-50%";
            } else if(g1 == "gg" && g2 == "gg") {
                document.getElementById("pos1").innerHTML = "g-100%";
            } else if((g1 == "gg" && g2 == "GG")||(g1 == "GG" && g2 == "gg")) {
                document.getElementById("pos1").innerHTML = "G-100%";
            } else if(g1 == "Gg" && g2 == "Gg"){
                document.getElementById("pos1").innerHTML = "G-75%"
                document.getElementById("pos2").innerHTML = "g-25%"
            }
            
        }
    }
});
