/**
 * Admin-facing JavaScript for Glass Try-On AR
 */
(function($) {
    'use strict';

    $(document).ready(function() {
        // Media uploader for glass try-on image
        let mediaUploader;

        $('.upload_glass_tryon_image_button').on('click', function(e) {
            e.preventDefault();

            // If the uploader object has already been created, reopen
            if (mediaUploader) {
                mediaUploader.open();
                return;
            }

            // Create the media frame
            mediaUploader = wp.media({
                title: 'Select Glass Try-On Image',
                button: {
                    text: 'Use this image'
                },
                library: {
                    type: 'image/png'
                },
                multiple: false
            });

            // When an image is selected, run a callback
            mediaUploader.on('select', function() {
                const attachment = mediaUploader.state().get('selection').first().toJSON();
                $('#_glass_tryon_image_id').val(attachment.id);
                $('#glass_tryon_image_preview').attr('src', attachment.url).show();
                $('.remove_glass_tryon_image_button').show();
                $('.upload_glass_tryon_image_button').text('Change Image');
            });

            mediaUploader.open();
        });

        // Remove image
        $('.remove_glass_tryon_image_button').on('click', function(e) {
            e.preventDefault();
            $('#_glass_tryon_image_id').val('');
            $('#glass_tryon_image_preview').hide();
            $(this).hide();
            $('.upload_glass_tryon_image_button').text('Upload Image');
        });

        // Load existing image on page load
        const existingImageId = $('#_glass_tryon_image_id').val();
        if (existingImageId) {
            // Image preview will be handled by PHP
        }
    });
})(jQuery);