import React from 'react';

export interface Headline {
  text: string;
  rank: number;
}

export interface MagazineCoverData {
  mainHeadline: string;
  backgroundImage: string;
  sideHeadlines: Headline[];
  issueDate: string;
  topic: string;
}

export default function MagazineCover({ data }: { data: MagazineCoverData }) {
  return (
    <div className="magazine-cover">
      <div 
        className="magazine-background"
        style={{ backgroundImage: `url(${data.backgroundImage})` }}
      >
        <div className="magazine-overlay"></div>
        
        <div className="magazine-header">
          <h1 className="magazine-title">FOOTBALL</h1>
          <div className="magazine-issue">
            <span className="issue-date">{data.issueDate}</span>
          </div>
        </div>

        <div className="magazine-content">
          <div className="main-story">
            <div className="main-headline-container">
              <span className="main-headline-label">THE BIG STORY</span>
              <h2 className="main-headline">{data.mainHeadline}</h2>
            </div>
          </div>

          <div className="side-stories">
            {data.sideHeadlines.map((headline, idx) => (
              <div key={idx} className="side-story">
                <p className="side-headline">{headline.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="magazine-footer">
          <span className="topic-label">{data.topic}</span>
        </div>
      </div>
    </div>
  );
}
