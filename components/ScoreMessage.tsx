type Props = {
  score: number;
  question: Array<unknown>;
};

const ScoreMessage = (props: Props) => {
  if (props.score <= 1) {
    return (
      <h2 className="warning">
        You scored {props.score} out of {props.question.length}. Study up and
        try again!
      </h2>
    );
  }

  if (props.score >= 2 && props.score < 4) {
    return (
      <h2 className="close">
        Not bad. You got {props.score} out of {props.question.length}, but still
        need to study.
      </h2>
    );
  }

  if (props.score === 4) {
    return (
      <h2 className="close">
        Wow, you got {props.score} out of {props.question.length}. Almost
        perfect. Keep trying!
      </h2>
    );
  }

  if (props.score === 5) {
    return (
      <>
        <h2 className="success slide-in-blurred-top">
          You&apos;re a trivia master!
        </h2>
        <p>
          You got {props.score} out of {props.question.length} right!
        </p>
      </>
    );
  }

  return null;
};

export default ScoreMessage;