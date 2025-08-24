import { useQuery, useMutation } from "@apollo/client";
import { GET_USER_SCHOOLS } from "../graphql/queries/school.queries";
import { UPDATE_SCHOOL } from "../graphql/mutations/school.mutations";
import { School, SchoolUpdateInput } from "../types/School";
import { nasaLog } from "../../auth/nasaLogger";

/**
 * Hook to fetch all schools for a given user by Auth0 ID
 */
export const useUserSchools = (auth0_id: string) => {
  const { data, loading, error, refetch } = useQuery(GET_USER_SCHOOLS, {
    variables: { auth0_id }, // ✅ must match schema
    fetchPolicy: "network-only",
  });

  if (error) {
    nasaLog("ERROR", "schoolService", `Failed to fetch schools: ${error.message}`, {
      auth0_id,
      operation: "useUserSchools",
      graphQLErrors: error.graphQLErrors,
      networkError: error.networkError,
      fullError: JSON.stringify(error),
    });
  }

  return {
    schools: (data?.userByAuth0Id?.schools as School[]) ?? [],
    loading,
    error,
    refetch,
  };
};

/**
 * Hook to update a school profile
 */
export const useUpdateSchoolProfile = () => {
  const [mutate, { data, loading, error }] = useMutation(UPDATE_SCHOOL);

  const updateSchoolProfile = async (updateData: SchoolUpdateInput): Promise<School> => {
    try {
      const response = await mutate({
        variables: {
          id: updateData.id,
          name: updateData.name,
          email: updateData.email,
          phone: updateData.phone,
          address: updateData.address,
          logoUri: updateData.logoUri,
        },
      });

      return response.data.updateSchool as School;
    } catch (err: any) {
      nasaLog("ERROR", "schoolService", `Failed to update school: ${err.message}`, {
        schoolId: updateData.id,
        operation: "useUpdateSchoolProfile",
        fullError: JSON.stringify(err),
      });
      throw err;
    }
  };

  return { updateSchoolProfile, data, loading, error };
};
