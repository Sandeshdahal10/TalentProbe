import ProtectedRoute from "../../components/ProtectedRoute";
import InterviewHistory from "../../views/InterviewHistory";

export default function Page() {
  return (
    <ProtectedRoute>
      <InterviewHistory />
    </ProtectedRoute>
  );
}
