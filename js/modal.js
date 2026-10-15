document.addEventListener("DOMContentLoaded", function() {
    var modal = document.getElementById("imageModal");
    var images = document.querySelectorAll('.section-amenities__image');
    var modalImg = document.getElementById("modalImg");
    var captionText = document.getElementById("caption");

    images.forEach(function(image) {
        (image.closest("a") || image.parentElement).onclick = function(event) {
            event.preventDefault();  // Предотвращение перехода по ссылке
            modal.style.display = "block";
            modalImg.src = image.src;
            captionText.innerHTML = image.alt;
            span.focus();
        };
    });

    var span = document.getElementsByClassName("close")[0];
    span.onclick = function() { 
        modal.style.display = "none";
    };

    // Закрытие по Escape для клавиатуры
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape" && modal.style.display === "block") {
            modal.style.display = "none";
        }
    });
});
