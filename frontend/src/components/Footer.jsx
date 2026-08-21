import React from 'react';

export const Footer = () => {
  return (
    <footer className="footer">
      <p className="copyright-text">
        &copy; {new Date().getFullYear()} Task Tracker. All rights reserved.
      </p>
    </footer>
  );
};
