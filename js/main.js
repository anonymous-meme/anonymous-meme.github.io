const API = 'https://script.google.com/macros/s/AKfycbwO9qbgzwihZdsTTFWv6GmKToQ5rGm--ckLv4VgAat7UDl_eSBIbmnq8HxFDSgDir2E/exec';

let loadedPosts = [];

async function getPosts(loaded){
    const form = new FormData();
    form.append("action", "getPosts");
    form.append("loaded", JSON.stringify(loaded));

    const response = await fetch(API, {
        method: "POST",
        body: form,
        redirect: "follow"
    });

    const data = await response.json();

    if(data.success){
        if(data.posts.length === 0){
            hasMorePosts = false;
            document.querySelector('.infinity-loader').style.display = 'none';
            return;
        }
        renderPosts(data.posts);
    }
    else{
        alert('Something went wrong!');
    }
}



function renderPosts(posts){
    for(var i=0; i<posts.length; i++){
        var post = posts[i];
        loadedPosts.push(post.id);

        var author = authors.find(x => Number(x.id) == Number(post.author));

        var imageHTML = ``;

        if(post.image && post.image.trim() !== ''){
            imageHTML = `<img src="${post.image}" class="post-image">`;
        }

        var card = `
            <div class="card" id="id${post.id}">
            <div class="left">
                <div style="background-image:URL(${author.pp})" class="pp"></div>
            </div>
            <div class="right">
                <div class="p1">
                    <div class="name">${author.name}</div>
                    <div class="time">${formatTime(post.time)}</div>
                </div>
                <div class="p2">
                    ${post.text.replace(/\r?\n/g, '<br>')} 
                </div>
                <div class="p3">
                    ${imageHTML} 
                </div>
                <div class="controls">
                    <div class="reactions">
                        <div class="reaction">
                            <div onclick="sendReaction('${post.id}', 0);" class="icon" style="background-image:url(css/assets/r1.png);"></div>
                            <div class="number">${post.reactions[0]}</div>
                        </div>
                        <div class="reaction">
                            <div onclick="sendReaction('${post.id}', 1);" class="icon" style="background-image:url(css/assets/r2.png);"></div>
                            <div class="number">${post.reactions[1]}</div>
                        </div>
                        <div class="reaction">
                            <div onclick="sendReaction('${post.id}', 2);" class="icon" style="background-image:url(css/assets/r3.png);"></div>
                            <div class="number">${post.reactions[2]}</div>
                        </div>
                        <div class="reaction">
                            <div onclick="sendReaction('${post.id}', 3);" class="icon" style="background-image:url(css/assets/r4.png);"></div>
                            <div class="number">${post.reactions[3]}</div>
                        </div>
                        <div class="reaction">
                            <div onclick="sendReaction('${post.id}', 4);" class="icon" style="background-image:url(css/assets/r5.png);"></div>
                            <div class="number">${post.reactions[4]}</div>
                        </div>
                    </div>
                    <div class="comment-share-bar">
                        <div class="comment-btn" onclick="openComments('${post.id}');">
                            <div class="icon"><i class="fa fa-commenting-o" aria-hidden="true"></i></div>
                            <div class="number">${post.totalComments}</div>
                        </div>
                        <div class="share-btn">
                            <div class="icon"><i class="fa fa-share" aria-hidden="true"></i></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;

        document.querySelector('.main-container').innerHTML += card;
    }
}



function formatTime(time) {

    const seconds = Math.floor((Date.now() - Number(time)) / 1000);

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + "m ago";

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";

    const days = Math.floor(hours / 24);
    if (days < 30) return days + "d ago";

    const months = Math.floor(days / 30);
    if (months < 12) return months + "mo ago";

    const years = Math.floor(days / 365);
    return years + "y ago";
}




let isLoading = false;
let hasMorePosts = true;

const loader = document.querySelector('.infinity-loader');

const observer = new IntersectionObserver(async (entries) => {
    if (entries[0].isIntersecting && !isLoading && hasMorePosts) {
        isLoading = true;

        await getPosts(loadedPosts);

        isLoading = false;
    }
}, {
    root: null,
    rootMargin: '300px',
    threshold: 0
});

observer.observe(loader);



for(var i=0; i<authors.length; i++){
    document.querySelector('.character-dialog-filter .dialog .characters').innerHTML+=`
        <div class="pp" id="id${authors[i].id}" style="background-image:URL(${authors[i].pp})" onclick="selectCharacter(${authors[i].id});"></div>
    `;
}


function openCharacterDialog(){
    document.querySelector('.character-dialog-filter').classList.add('open');
}
function closeCharacterDialog(){
    document.querySelector('.character-dialog-filter').classList.remove('open');
}

function selectCharacter(id){
    document.querySelectorAll('.character-dialog-filter .dialog .characters .pp').forEach(pp=>{
        pp.className = 'pp';
    });
    document.querySelector('.character-dialog-filter .dialog .characters .pp#id'+id).className='pp active';
    document.querySelector('.character-dialog-filter .dialog .name').innerText = authors.find(x=> x.id == id)?.name;
    document.querySelector('.top-banner .character-icon').style.backgroundImage = `URL(${authors.find(x=> x.id == id)?.pp})`;
    localStorage.setItem('author', id);
}

if(!localStorage.getItem('author')){
    openCharacterDialog();
    selectCharacter(1201);
}
else{
    selectCharacter(localStorage.getItem('author'));
}

function openEditor(){
    var author = authors.find(x=> x.id == localStorage.getItem('author'));
    document.querySelector('.editor-page').classList.add('open');
    document.querySelector('.editor-page .main .author .pp').style.backgroundImage = `URL(${author.pp})`;
    document.querySelector('.editor-page .main .author .name').innerText = author.name;
}
function closeEditor(){
    document.querySelector('.editor-page').classList.remove('open');
}



function publishPostReq(){
    var text = document.querySelector('.editor-page .main .text');
    if(text.value.trim() == ''){
        text.focus();
    }
    else{
        sendPostReq(text.value);
    }
}


async function sendPostReq(text){
    document.querySelector('.editor-page .publish-post-btn').className = 'publish-post-btn loading';
    try{
        const form = new FormData();
        form.append("action", "publishPost");
        form.append("author", localStorage.getItem('author'));
        form.append("text", text);
        form.append("image", uploadedImageData);


        const response = await fetch(API, {
            method: "POST",
            body: form,
            redirect: "follow"
        });

        const data = await response.json();

        if(data.success){
            closeEditor();
            document.querySelector('.editor-page .main .text').value='';
            document.querySelector('.editor-page .publish-post-btn').className = 'publish-post-btn';
            window.location = window.location;
        }
        else{
            alert('Something went wrong!');
            document.querySelector('.editor-page .publish-post-btn').className = 'publish-post-btn';
        }
    }
    catch(error){
        alert('Something went wrong!');
        document.querySelector('.editor-page .publish-post-btn').className = 'publish-post-btn';
    }
}


async function sendReaction(id, reaction){
    try{
        const form = new FormData();
        form.append("action", "sendReaction");
        form.append("id", id);
        form.append("reaction", reaction);


        const response = await fetch(API, {
            method: "POST",
            body: form,
            redirect: "follow"
        });

        const data = await response.json();

        if(data.success){
            
        }
        else{
            
        }
    }
    catch(error){
        
    }
}

currCommentPage = '';
async function openComments(id){
    currCommentPage = id;

    document.querySelector('.comment-page').classList.add('open');
    document.querySelector('.comment-page .main').innerHTML = `
        <div class="card skeleton">
                <div class="left">
                    <div class="pp"></div>
                </div>
                <div class="right">
                    <div class="p1">
                        <div class="name"></div>
                        <div class="time"></div>
                    </div>
                    <div class="p2"></div>
                </div>
            </div>

            <div class="card skeleton">
                <div class="left">
                    <div class="pp"></div>
                </div>
                <div class="right">
                    <div class="p1">
                        <div class="name"></div>
                        <div class="time"></div>
                    </div>
                    <div class="p2"></div>
                </div>
            </div>

            <div class="card skeleton">
                <div class="left">
                    <div class="pp"></div>
                </div>
                <div class="right">
                    <div class="p1">
                        <div class="name"></div>
                        <div class="time"></div>
                    </div>
                    <div class="p2"></div>
                </div>
            </div>
    `

    try{
        const form = new FormData();
        form.append("action", "getComments");
        form.append("id", id);

        const response = await fetch(API, {
            method: "POST",
            body: form,
            redirect: "follow"
        });

        const data = await response.json();

        if(data.success){
            renderComments(data.comments);
        }
        else{
            alert('Something went wrong!');
        }
    }
    catch(error){
        alert('Something went wrong!');
    }

}

function closeComments(){
    document.querySelector('.comment-page').classList.remove('open');
}

function renderComments(comments){
    document.querySelector('.comment-page .main').innerHTML = '';
    for(var i = comments.length-1; i>=0; i--){
        var author = authors.find(x=> x.id == comments[i].author);
        document.querySelector('.comment-page .main').innerHTML += `
            <div class="card">
                <div class="left">
                    <div class="pp" style="background-image:url(${author.pp});"></div>
                </div>
                <div class="right">
                    <div class="p1">
                        <div class="name">${author.name}</div>
                        <div class="time">${formatTime(comments[i].time)}</div>
                    </div>
                    <div class="p2">${comments[i].text.replace(/\r?\n/g, '<br>')}</div>
                </div>
            </div>
        `;
    }
}


function checkCommentInput(){
    var input = document.querySelector('.comment-page .input-bar .textarea');
    var sendBtn = document.querySelector('.comment-page .input-bar .send-comment-btn');
    if(input.innerText.trim() == ''){
        input.focus();
        sendBtn.className = 'send-comment-btn disabled';
    }
    else{
        sendBtn.className = 'send-comment-btn';
    }
}


async function sendComment(){
    var input = document.querySelector('.comment-page .input-bar .textarea');
    var sendBtn = document.querySelector('.comment-page .input-bar .send-comment-btn');
    sendBtn.className = 'send-comment-btn loading';

    try{
        const form = new FormData();
        form.append("action", "sendComment");
        form.append("id", currCommentPage);
        form.append("author", localStorage.getItem('author'));
        form.append("text", input.innerText);

        const response = await fetch(API, {
            method: "POST",
            body: form,
            redirect: "follow"
        });

        const data = await response.json();

        if(data.success){
            input.innerText = '';
            sendBtn.className = 'send-comment-btn disabled';
            renderComments(data.comments);
        }
        else{
            alert('Something went wrong!');
            sendBtn.className = 'send-comment-btn';
        }
    }
    catch(error){
        alert('Something went wrong!');
        sendBtn.className = 'send-comment-btn';
    }

}


async function getUpdates(loaded){
    const form = new FormData();
    form.append("action", "getUpdates");
    form.append("loaded", JSON.stringify(loaded));

    const response = await fetch(API, {
        method: "POST",
        body: form,
        redirect: "follow"
    });

    const data = await response.json();

    if(data.success){
        updatePosts(data.updates);
    }
    else{
        
    }
}

function updatePosts(updates){
    for(var i=0; i<updates.length; i++){
        document.querySelector('.main-container .card#id'+updates[i].id+' .comment-share-bar .comment-btn .number').innerText = updates[i].totalComments;
        document.querySelector('.main-container .card#id'+updates[i].id+' .right .p1 .time').innerText = formatTime(updates[i].time);
        updates[i].reactions.forEach((r, index)=>{
             document.querySelectorAll('.main-container .card#id'+updates[i].id+' .reactions .reaction .number')[index].innerText = r;
        })
    }
}

let updating = false;
setInterval(async () => {
    if (updating) return;
    updating = true;
    try {
        await getUpdates(loadedPosts);
    }
    catch (error) {
        console.error("Update failed:", error);
    }
    updating = false;
}, 2000);




function fileInputClicked() {
    document.querySelector('#file').click();
}

let uploadedImageData = "";

document.querySelector('#file').addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please select an image!');
        return;
    }

    const preview = document.querySelector('.editor-page .preview');
    const previewImg = preview.querySelector('img');

    try {
        const image = new Image();
        const url = URL.createObjectURL(file);

        image.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            const maxSize = 300;
            const scale = Math.min(
                maxSize / image.width,
                maxSize / image.height,
                1
            );

            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

            let quality = 0.65;
            let data;

            do {
                data = canvas.toDataURL('image/jpeg', quality);
                quality -= 0.1;
            } while (data.length > 45000 && quality >= 0.3);

            // Further reduce resolution if necessary
            while (data.length > 45000 && canvas.width > 50) {
                canvas.width = Math.round(canvas.width * 0.7);
                canvas.height = Math.round(canvas.height * 0.7);

                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

                data = canvas.toDataURL('image/jpeg', 0.4);
            }

            uploadedImageData = data;

            // Show preview using existing HTML img
            previewImg.src = data;
            preview.classList.add('active');

            console.log('Compressed image:', (data.length / 1024).toFixed(2), 'KB');

            URL.revokeObjectURL(url);
        };

        image.onerror = () => {
            URL.revokeObjectURL(url);
            alert('Unable to load image!');
        };

        image.src = url;

    } catch (error) {
        console.error(error);
        URL.revokeObjectURL(url);
        alert('Image compression failed!');
    }
});


// Delete uploaded image
document.querySelector('.editor-page .preview .delete').addEventListener('click', function () {
    uploadedImageData = '';

    document.querySelector('#file').value = '';

    const preview = document.querySelector('.editor-page .preview');

    preview.querySelector('img').src = '';
    preview.classList.remove('active');
});