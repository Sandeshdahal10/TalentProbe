import ProtectedRoute from "../../components/ProtectedRoute";
import InterviewPage from "../../views/InterviewPage";

export default function Page() {
  return (
    <ProtectedRoute>
      <InterviewPage />
    </ProtectedRoute>
  );
}
