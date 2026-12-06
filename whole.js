<script>
document.addEventListener("DOMContentLoaded", () => {
    const video = document.getElementById("myVideo");

    video.muted = true;
    video.playsInline = true;

    video.play().catch(err => {
        console.log("Autoplay blocked:", err);
    });
});
</script>