document.addEventListener("DOMContentLoaded", function() {
    var modal = document.getElementById("imageModal");
    var images = document.querySelectorAll('.section-amenities__image');
    var modalImg = document.getElementById("modalImg");
    var captionText = document.getElementById("caption");

    images.forEach(function(image) {
        image.parentElement.onclick = function(event) {
            event.preventDefault();  // Предотвращение перехода по ссылке
            modal.style.display = "block";
            modalImg.src = image.src;
            captionText.innerHTML = image.alt;
        };
    });

    var span = document.getElementsByClassName("close")[0];
    span.onclick = function() { 
        modal.style.display = "none";
    };
});
