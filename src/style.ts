import { css } from 'lit';

const style = css`
  :host {
    --line-height: 1.2em;
    --base-font-size: 10cqw;
  }

  .gcclock-words {
    background-color: var(--ha-card-background, var(--card-background-color, #222));
    width: 100%;
    padding: 3rem;
    position: relative;
    box-sizing: border-box;
    box-shadow: var(--ha-card-box-shadow, none);
    border-radius: var(--ha-card-border-radius, 12px);
    border-color: var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    border-width: var(--ha-card-border-width, 1px);
    border-style: solid;
    container-type: inline-size;
    font-family: 'Rubik', sans-serif;
    font-weight: 500;
    font-style: normal;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .gcclock-words .line {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    line-height: var(--line-height);
    width: 100%;
  }

  .gcclock-words .line .word {
    font-size: var(--base-font-size);
    line-height: 120%;
    color: var(--gcclock-muted-color, var(--primary-text-color));
    text-transform: uppercase;
    display: block;
    opacity: var(--gcclock-muted-opacity, 0.1);
    transition:
      opacity 0.2s ease-in-out,
      color 0.2s ease-in-out;
    margin: 0;
  }

  .gcclock-words .line .word.active {
    color: var(--gcclock-highlight-color, var(--primary-color));
    opacity: 1;
    text-shadow: var(--gcclock-glow, none);
  }
`;

export default style;
