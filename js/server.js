function doPost(e) {

  let result;

  if (e.parameter.action == "getPosts") {
    result = getPosts(JSON.parse(e.parameter.loaded));
  }
  else if (e.parameter.action == "publishPost") {
    result = publishPost(e.parameter.author, e.parameter.text, e.parameter.image);
  }
  else if (e.parameter.action == "sendReaction") {
    result = sendReaction(e.parameter.id, e.parameter.reaction);
  }
  else if (e.parameter.action == "getComments") {
    result = getComments(e.parameter.id);
  }
  else if (e.parameter.action == "sendComment") {
    result = sendComment(e.parameter.id, e.parameter.author, e.parameter.text);
  }
  else if (e.parameter.action == "getUpdates") {
    result = getUpdates(JSON.parse(e.parameter.loaded));
  }
  else {
    result = {
      success: false,
      message: "Unknown action."
    };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}




function getPosts(loaded){
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
  const data = sheet.getDataRange().getValues();

  let posts = [];
  for(let i=data.length-1; i>=1; i--){
    if((!loaded.includes(data[i][0]) && (data[i][5] == 1))){
      posts.push({
        id: data[i][0],
        author: data[i][1],
        time: data[i][2],
        text: data[i][3],
        reactions: JSON.parse(data[i][4]),
        totalComments: JSON.parse(data[i][6]).length,
        image: data[i][7]
      });
    }
    if(posts.length>=20){
        break;
    }
  }

  return{
    success: true,
    posts: posts
  }
}


function getUpdates(loaded){
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
  const data = sheet.getDataRange().getValues();

  let updates = [];
  for(let i=data.length-1; i>=1; i--){
    if((loaded.includes(data[i][0]) && (data[i][5] == 1))){
      updates.push({
        id: data[i][0],
        time: data[i][2],
        reactions: JSON.parse(data[i][4]),
        totalComments: JSON.parse(data[i][6]).length
      });
    }
  }

  return{
    success: true,
    updates: updates,
    posts: posts
  }
}


function publishPost(author, text, image){
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
    const id = Utilities.getUuid();
    const time = Date.now();
    const reactions = "[0, 0, 0, 0, 0]";
    const status = 1;
    const comments = "[]";

    sheet.appendRow([
        id,
        author,
        time,
        text,
        reactions,
        status,
        comments,
        image
    ]);

    return {
        success: true,
        id: id
    };
}

function getComments(id){
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
        if(data[i][0] == id){
            return {
                success: true,
                comments: JSON.parse(data[i][6])
            }
        }
    }
    return{
        success: false,
        message: 'Post not found'
    }
}

function sendComment(id, author, text){
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
        if(data[i][0] == id){
            var comments = JSON.parse(data[i][6]);
            comments.push({
                author: author,
                text: text,
                time: Date.now()
            });

            sheet.getRange(i + 1, 7).setValue(JSON.stringify(comments));

            return {
                success: true,
                comments: comments
            }
        }
    }
    return{
        success: false,
        message: 'Post not found'
    }
}


function sendReaction(id, reaction) {

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("posts");
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {

        if (data[i][0] == id) {

            let reactions = data[i][4];

            reactions = typeof reactions === "string"
                ? JSON.parse(reactions)
                : reactions;

            reactions[reaction]++;

            sheet.getRange(i + 1, 5).setValue(JSON.stringify(reactions));

            return {
                success:true
            };
        }
    }

    return {
        success:false,
        message: 'No posts found'
    };
}