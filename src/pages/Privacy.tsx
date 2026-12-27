import React from 'react';

// The paragraph is approved wording (Chris, 2026-12-27: "Yes, add them",
// https://github.com/chrishacia/studio-deploy/issues/531). Do not edit it without his yes.
const Privacy: React.FC = () => {
  return (
    <div>
      <h1>Privacy</h1>
      <h2>Analytics</h2>
      <p>
        We run our own copy of Umami at stats.hacia.net to count visits and simple actions, such as which
        buttons and links are clicked, how far a page is scrolled, how long a visit lasts, how fast pages load, when something
        breaks, and in our games, things like starting or finishing a level. It never records your name,
        email address, messages or anything you type. It uses no cookies, and uses your IP address only to
        work out a rough location, without storing it. If your browser asks not to be tracked, we send
        nothing. Detailed records are deleted after about 180 days.
      </p>
      <h2>The text you check</h2>
      <p>
        The text you enter is sent to our own server to be scored. We do not store it there or pass it to
        anyone else. Your history, including the text, is saved only in your own browser, and you can delete
        it there at any time.
      </p>
    </div>
  );
};

export default Privacy;
