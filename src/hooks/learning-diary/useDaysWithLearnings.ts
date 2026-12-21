import { useLearningsQuery } from "generated/graphql";
import { DateTime } from "luxon";
import { useMemo } from "react";
import buildGraphqlClient from "utils/consts/buildGraphqlClient";

const useDaysWithLearnings = () => {
  const { data } = useLearningsQuery(buildGraphqlClient());

  const days = useMemo(() => {
    const learnings = data?.learnings || [];
    const today = DateTime.now().toISODate();

    const days = learnings.reduce<string[]>(
      (result, learning) => {
        // toISODate() returns null for invalid dates
        const isoDate = DateTime.fromISO(learning.datetime).toISODate();
        if (isoDate && !result.includes(isoDate)) return [...result, isoDate];
        return result;
      },
      today ? [today] : []
    );
    return days.sort();
  }, [data]);

  return days;
};

export default useDaysWithLearnings;
