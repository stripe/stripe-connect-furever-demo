import {getServerSession} from 'next-auth/next';
import {authOptions} from '@/lib/auth';
import {stripe} from '@/lib/stripe';
import {getFinancingOffersList} from '../api_helpers';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return new Response('The current route requires authentication', {
        status: 403,
      });
    }

    const connected_account = session.user.stripeAccountId;
    if (!connected_account?.trim()) {
      return new Response(
        'No Stripe connected account is linked to this user',
        {
          status: 403,
        }
      );
    }

    const offer = (
      await getFinancingOffersList({
        connected_account: connected_account,
        limit: 1,
      })
    ).data
      .filter((o) => o.status === 'paid_out')
      .at(0);

    if (offer === undefined) {
      throw Error(
        'Unable to find offer with status `paid_out` for connected account: ' +
          connected_account
      );
    }

    await stripe.rawRequest(
      'POST',
      `/v1/capital/financing_offers/${offer!.id}/fully_repay`,
      {}
    );

    return new Response(
      JSON.stringify({
        offer,
      }),
      {status: 200, headers: {'Content-Type': 'application/json'}}
    );
  } catch (error: any) {
    console.error(
      'An error occurred when calling the Stripe API to fully repay test financing offer',
      error
    );
    return new Response(error.message, {status: 500});
  }
}
