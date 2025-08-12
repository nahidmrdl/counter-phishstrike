chrome.webRequest.onBeforeRequest.addListener(function(details){
    console.log("URL detected:", details.url);
},
{urls:["<all_urls>"]},
["blocking"]
);